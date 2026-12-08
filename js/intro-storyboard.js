const colors = {
  navy: '#101d38', oxford: '#304e80', ivory: '#faf6ed', blue: '#c8ddf1',
  yellow: '#f8e6a0', green: '#193f35', brown: '#51382d',
};
const reveal = (text, delay = 0) => `<span class="sr-reveal"><span style="--d:${delay}s">${text}</span></span>`;
const line = (text, delay = .3, className = '') => `<p class="sr-slide ${className}" style="--d:${delay}s">${text}</p>`;
const note = (text, delay) => line(text, delay, 'sr-note');
const script = (text, delay = .15) => `<h2 class="sr-script"><span class="sr-ink-reveal" style="--d:${delay}s">${text}</span></h2>`;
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

// Cues are [seconds from scene start, pitch, end pitch, duration, level].
const scenes = [
  {
    at: 0, theme: ['navy', 'ivory', 'yellow'], name: 'visitor',
    html: `<div class="sr-black-lead"></div><div class="sr-visitor-title">${line('Oh.<span class="sr-cursor"></span>', .25, 'sr-kicker')}
      <h2 class="sr-giant sr-impact" style="--d:.79s">Hi.</h2></div>
      <div class="sr-visitor-context">${note('A visitor.', 1.4)}${note('Well, this is unexpected.', 1.92)}
      <div class="sr-visitor-alert">${doodle('arrow-right', 2.02)}${line('Visitor detected.', 2.28, 'sr-notice')}</div></div>`,
    cues: [[.18, 410, 160, .09, .14], [.79, 205, 47, .34, .23], [2.28, 740, 310, .1, .09]],
  },
  {
    at: 5, theme: ['blue', 'navy', 'brown'], name: 'introvert',
    html: `${line('I made an', 0, 'sr-kicker')}<h2>${reveal('entire website', .19)}${reveal('<em>to talk about myself.</em>', .58)}</h2>
      <div class="sr-introvert-aside">${doodle('laptop', 1.3)}${note('As an introvert.', 1.3)}</div>${line('The irony is not lost on me.', 3.08)}`,
    cues: [[.19, 200, 82, .18, .14], [.58, 370, 120, .1, .12], [1.3, 810, 390, .15, .07]],
  },
  {
    at: 11, theme: ['ivory', 'navy', 'brown'], name: 'name',
    html: `<div class="sr-name-crown">${line('Anyway. I’m', 0, 'sr-kicker')}${doodle('star', .75)}</div>
      ${script('Sumairah Rahman.')}
      <div class="sr-name-tail">${doodle('star', 1.2)}${note('Yes, that was unnecessarily dramatic.', 2.62)}</div>
      ${line('My website. My rules.', 3.49)}`,
    cues: [[.22, 294, 440, .67, .085], [.57, 440, 659, .55, .085], [1.43, 196, 98, .4, .173], [3.49, 430, 190, .07, .09]],
  },
  {
    at: 17, theme: ['green', 'ivory', 'yellow'], name: 'credentials',
    html: `<h2>${reveal('Computer scientist.')}${reveal('Software engineer.', .64)}${reveal('Aspiring researcher.', 1.28)}
      ${reveal('<strong>Chronic overthinker.</strong>', 2.04)}</h2>${note('The fourth one is unpaid.', 3.02)}
      ${line('Overthinking.app <span>Running in background · CPU: concerning</span>', 3.66, 'sr-notice')}`,
    cues: [[0, 196, 86, .17, .12], [.64, 225, 105, .18, .13], [1.28, 270, 112, .18, .145], [2.04, 200, 42, .36, .25], [3.66, 880, 345, .14, .1]],
  },
  {
    at: 23, theme: ['navy', 'ivory', 'blue'], name: 'problems',
    html: `${line('I like solving', 0, 'sr-kicker')}<div class="sr-problem-grid">${Array.from({length: 6}, (_, i) => reveal('PROBLEMS.', .16 + i * .11)).join('')}</div>
      <h2 class="sr-problem-answer">${reveal('The complicated ones, <em>obviously.</em>', 1.46)}</h2>
      ${line('Problem → Research → More questions → Another problem', 2.14, 'sr-flow')}
      ${note('Why make life easy? Excellent system. No notes.', 2.95)}`,
    cues: [...Array.from({length: 6}, (_, i) => [.16 + i * .11, 180 + i * 20, 85, .09, .1]), [1.46, 300, 95, .18, .16], [2.14, 620, 210, .1, .07]],
  },
  {
    at: 28, theme: ['oxford', 'ivory', 'yellow'], name: 'montage',
    html: `${line('Does any actual work happen here?', 0, 'sr-kicker')}
      <div class="sr-credit-roll">${['George Washington University', 'Computer science', 'Tenstorrent', 'Software engineering', 'Machine learning', 'Human-computer interaction', 'Research-oriented projects'].map((text, i) => reveal(text, .35 + i * .34)).join('')}</div>
      <h2>${reveal('<em>Surprisingly, yes.</em>', 3.37)}</h2><div class="sr-receipt">${note('Receipts available.', 3.92)}${doodle('pdf', 3.92)}</div>`,
    cues: [...Array.from({length: 7}, (_, i) => [.35 + i * .34, 220 + i * 30, 110, .105, .105]), [3.37, 277, 59, .25, .19], [3.92, 720, 280, .16, .08]],
  },
  {
    at: 35, theme: ['yellow', 'brown', 'navy'], name: 'hobbies',
    html: `<div class="sr-hobby-grid">${hobbies.map(([text, icon], i) => `<div>${doodle(icon, .29 + i * .4)}${reveal(text, i * .4)}</div>`).join('')}</div>
      <h2>${reveal('Apparently, one personality trait wasn’t enough.', 3.55)}</h2>${note('Neither was one degree.', 4.48)}`,
    cues: [...hobbies.map((_, i) => [i * .4, 330 + i * 47, 215, .11, .09]), [3.55, 230, 58, .2, .15], [4.48, 570, 240, .07, .075]],
  },
  {
    at: 42, theme: ['brown', 'ivory', 'yellow'], name: 'human',
    html: `${line('But underneath all that sarcasm…', 0, 'sr-kicker')}${script('I genuinely care.', .55)}<div class="sr-heart-band">${doodle('heart', 1.13)}</div>
      ${line('About people. About what I make. About making things better.', 2.38)}${note('Disgustingly sincere. Moving on.', 3.61)}`,
    cues: [[.55, 349, 440, .55, .078], [1.13, 440, 523, .48, .072], [3.61, 580, 255, .12, .088]],
  },
  {
    at: 48, theme: ['navy', 'ivory', 'blue'], name: 'tabs',
    html: `<h2>${reveal('One person.')}${reveal('<em>Many interests.</em>', .27)}</h2>${line('An unreasonable number of open tabs.', .65)}
      <div class="sr-tab-pile">${tabs.map((text, i) => `<span style="--d:${.76 + i * .115}s">${text}</span>`).join('')}</div>
      ${line('Too many interests detected. Suggested solution: folders.', 2.63, 'sr-notice')}${note('Fine.', 3.48)}`,
    cues: [...tabs.map((_, i) => [.76 + i * .115, 610 + i * 35, 265, .053, .069]), [2.63, 740, 215, .14, .088]],
  },
  {
    at: 54, theme: ['ivory', 'navy', 'brown'], name: 'worlds',
    html: `<h2>${reveal('So I divided myself into folders.')}</h2>${note('Very healthy. Very normal.', .36)}
      <nav class="sr-folder-cast" aria-label="Go directly to a portfolio world">${folders(true)}</nav>
      ${line('Go ahead. Invade my privacy professionally.', 2.17)}`,
    cues: [[.48, 392, 184, .22, .12], [.79, 493, 220, .22, .12], [1.1, 587, 275, .22, .12], [2.17, 590, 270, .095, .077]],
  },
  {
    at: 59, theme: ['navy', 'ivory', 'yellow'], name: 'signature',
    html: `<h2 class="sr-impact">A work in<br>progress.</h2>
      <div class="sr-tagline-line">${line('With documentation.', .85, 'sr-expressive')}${doodle('star', 1.35)}</div>
      ${note('Version: ongoing.', 1.9)}<div class="sr-folder-cast sr-final-folders" aria-hidden="true">${folders(false)}</div>`,
    cues: [[0, 210, 52, .35, .23], [.85, 440, 588, .49, .09], [1.35, 550, 740, .48, .08], [4.34, 198, 79, .46, .132]],
  },
];

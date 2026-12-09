const moods = [
  { id: 'country', name: 'Country', title: 'Dust on the Dashboard', description: 'Acoustic stories for the scenic route.', songs: [['County Line', 'June Alder'], ['A Road Without Signs', 'Wren Hollow'], ['Field Notes', 'Mira West']] },
  { id: 'dance', name: 'Dance', title: 'Room to Move', description: 'Bright rhythms for a night in motion.', songs: [['Switchback', 'Neon Assembly'], ['Window Seat', 'Iona Circuit'], ['Blue Strobe', 'The Late Shift']] },
  { id: 'rock', name: 'Rock', title: 'Feedback Loop', description: 'Guitars turned up and edges left rough.', songs: [['Concrete Weather', 'Static Orchard'], ['Little Fault Lines', 'The Paper Strays'], ['Turn the Amp', 'Vale North']] },
  { id: 'pop', name: 'Pop', title: 'In Rotation', description: 'Effervescent hooks and choruses that stick.', songs: [['Postcard in Pink', 'Lena Sunday'], ['Half Past Golden', 'Oriel Avenue'], ['Bubble Glass', 'Pia Vale']] },
  { id: 'jazz', name: 'Jazz', title: 'After Hours', description: 'Brush drums and soft brass for a slower evening.', songs: [['Soft Corners', 'The Juniper Trio'], ['Last Table', 'Nico Bell'], ['Warm Light on Glass', 'Dove & Reed']] },
];

const phone = document.querySelector('[data-sp-phone]');
const screens = [...phone.querySelectorAll('[data-sp-screen]')];
const back = phone.querySelector('[data-sp-back]');
const moodList = phone.querySelector('[data-sp-moods]');
const songList = phone.querySelector('[data-sp-songs]');
const playlistArt = phone.querySelector('[data-sp-playlist-art]');
const trackArt = phone.querySelector('[data-sp-track-art]');
let moodOpener;
let trackOpener;
let currentMood;
let currentScreen = 'moods';

function setArt(element, mood, variation = 0) {
  element.className = `sp-art sp-art-${mood.id}`;
  element.style.setProperty('--art-angle', `${variation * 23 + 27}deg`);
}

function showScreen(name, focusTarget) {
  currentScreen = name;
  for (const screen of screens) screen.hidden = screen.dataset.spScreen !== name;
  back.hidden = name === 'moods';
  const screen = screens.find(panel => panel.dataset.spScreen === name);
  screen.classList.remove('sp-slide');
  void screen.offsetWidth;
  screen.classList.add('sp-slide');
  (focusTarget || screen.querySelector('h3')).focus();
}

function selectTrack(song, index, button) {
  trackOpener = button;
  phone.querySelector('[data-sp-track-title]').textContent = song[0];
  phone.querySelector('[data-sp-track-artist]').textContent = song[1];
  setArt(trackArt, currentMood, index + 1);
  showScreen('track');
}

function selectMood(mood, button) {
  currentMood = mood;
  moodOpener = button;
  phone.querySelector('[data-sp-playlist-title]').textContent = mood.title;
  phone.querySelector('[data-sp-playlist-description]').textContent = mood.description;
  setArt(playlistArt, mood);
  songList.replaceChildren();
  mood.songs.forEach((song, index) => {
    const item = document.createElement('li');
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'sp-song';
    const art = document.createElement('span');
    setArt(art, mood, index + 1);
    art.setAttribute('aria-hidden', 'true');
    const labels = document.createElement('span');
    const title = document.createElement('strong');
    const artist = document.createElement('small');
    title.textContent = song[0];
    artist.textContent = song[1];
    labels.append(title, artist);
    row.append(art, labels);
    row.addEventListener('click', () => selectTrack(song, index, row));
    item.append(row);
    songList.append(item);
  });
  showScreen('playlist');
}

for (const mood of moods) {
  const button = document.createElement('button');
  const label = document.createElement('span');
  button.type = 'button';
  setArt(button, mood);
  label.textContent = mood.name;
  button.append(label);
  button.addEventListener('click', () => selectMood(mood, button));
  moodList.append(button);
}

function goBack() {
  if (currentScreen === 'track') showScreen('playlist', trackOpener);
  else if (currentScreen === 'playlist') showScreen('moods', moodOpener);
}

back.addEventListener('click', goBack);
phone.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || currentScreen === 'moods') return;
  event.preventDefault();
  goBack();
});
phone.hidden = false;

const motionToggle = document.querySelector('.sp-pause');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function syncMotionControl() {
  motionToggle.hidden = reducedMotion.matches;
}

motionToggle.addEventListener('click', () => {
  const paused = document.body.toggleAttribute('data-sp-paused');
  motionToggle.setAttribute('aria-pressed', String(paused));
});
reducedMotion.addEventListener('change', syncMotionControl);
syncMotionControl();

const motionRegions = document.querySelectorAll('[data-sp-motion]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('sp-in-view', entry.isIntersecting);
  });
  for (const region of motionRegions) observer.observe(region);
} else {
  for (const region of motionRegions) region.classList.add('sp-in-view');
}

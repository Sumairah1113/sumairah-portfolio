const exhibits = {
  2010: {
    fashion: ['Colour in layers', 'Bright blocks overlap like accessories pulled from the same drawer. The palette lets loud colours sit beside each other.'],
    sound: ['An imagined mixtape', 'Repeated pulses suggest a playlist changing tracks. This is a silent composition about rhythm and contrast.'],
    tech: ['The pocket window', 'Small frames sit inside a saturated field, imagining the move from a shared computer toward a screen carried everywhere.'],
    visual: ['Neon afterimages', 'Pink, violet and cyan hold their own space in the frame. The sharp edges echo the playful mood line in the period model.'],
  },
  2015: {
    fashion: ['The curated outfit', 'Lilac, blush and cream form layers that feel arranged and rearranged, like choices made for a mood board.'],
    sound: ['Soft transitions', 'Rounded shapes repeat at different heights. The pattern suggests the pace of a quiet mix without reproducing a recording.'],
    tech: ['A feed as a room', 'The panes suggest a personal blog or image feed. Their overlapping edges leave the composition feeling deliberately unfinished.'],
    visual: ['Soft chaos', 'A collage places blush beside pale lilac and lets the edges meet imperfectly, in response to the period’s Tumblr mood.'],
  },
  2020: {
    fashion: ['Inside clothes', 'Muted forms and a narrow beam of light make this a quieter room. The visual study imagines clothing within a familiar interior.'],
    sound: ['Sound through a wall', 'Widely spaced lines interrupt a quiet field, suggesting how a familiar sound can feel distant. The exhibit is silent.'],
    tech: ['Rooms inside screens', 'Separated panes sit across a wide field as a visual interpretation of social interaction mediated through screens.'],
    visual: ['A little more space', 'Slate, blue and gray-green leave larger gaps between forms. The open intervals are part of the composition.'],
  },
  2025: {
    fashion: ['A smaller collection', 'Earth-toned layers create a quieter composition with enough space to notice how each form sits alongside the others.'],
    sound: ['A slower pulse', 'A sparse sequence of vertical marks gives each beat more room in this silent interpretation.'],
    tech: ['Choosing what stays visible', 'A few framed elements remain in view. The composition asks what we choose to keep around us when more could be shown.'],
    visual: ['A place to pause', 'Moss, sand and olive organize a small set of shapes under warmer light, interpreting the original grounded mood line.'],
  },
};

const experience = document.querySelector('[data-int-experience]');
const gate = experience.querySelector('[data-int-view="gate"]');
const hall = experience.querySelector('[data-int-view="hall"]');
const room = experience.querySelector('[data-int-view="room"]');
const breadcrumb = experience.querySelector('#int-breadcrumb');
const exhibit = experience.querySelector('#int-exhibit-note');
const categories = [...experience.querySelectorAll('[data-int-exhibit]')];
const years = [...experience.querySelectorAll('[data-int-year]')].map(button => button.dataset.intYear);
const previous = experience.querySelector('[data-int-action="previous"]');
const next = experience.querySelector('[data-int-action="next"]');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.int-motion');
let activeView = gate;
let year = years[0];
let category;
let paused = false;

function syncMotion() {
  motionToggle.hidden = motion.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  document.body.toggleAttribute('data-motion-paused', paused);
}
motionToggle.addEventListener('click', () => {
  paused = !paused;
  syncMotion();
});
motion.addEventListener('change', syncMotion);
syncMotion();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) target.classList.toggle('is-in-view', isIntersecting);
  });
  for (const target of document.querySelectorAll('[data-int-motion]')) observer.observe(target);
}

function show(view, label, focusTarget) {
  for (const panel of [gate, hall, room]) panel.hidden = panel !== view;
  activeView = view;
  breadcrumb.textContent = `Intervals · ${label}`;
  (focusTarget || view.querySelector('h3')).focus();
}

function closeExhibit(restoreFocus = true) {
  for (const choice of categories) choice.setAttribute('aria-expanded', 'false');
  exhibit.hidden = true;
  if (restoreFocus && category) category.focus();
  category = undefined;
  if (activeView === room) breadcrumb.textContent = `Intervals · ${year}`;
}

function showHall(withDoors = false) {
  closeExhibit(false);
  hall.classList.toggle('is-arriving', withDoors);
  show(hall, 'Gallery hallway', withDoors ? null : hall.querySelector(`[data-int-year="${year}"]`));
}

function showRoom(selected) {
  if (!years.includes(selected)) return;
  closeExhibit(false);
  year = selected;
  const study = document.querySelector(`[data-study="${year}"]`);
  room.dataset.intervalYear = year;
  room.querySelector('h3').textContent = year;
  room.querySelector('.int-room-mood').textContent = study.querySelector('.int-mood').textContent;
  room.querySelector('.int-room-vibe').textContent = study.querySelector('.int-vibe').textContent;
  const index = years.indexOf(year);
  previous.disabled = index === 0;
  next.disabled = index === years.length - 1;
  for (const animation of room.getAnimations()) animation.cancel();
  if (!paused && !motion.matches && typeof room.animate === 'function') {
    room.animate([{ transform: 'translate3d(0,8px,0) scale(.983)', opacity: .74 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'ease-out' });
  }
  show(room, year);
}

function openExhibit(button) {
  const key = button.dataset.intExhibit;
  const [title, description] = exhibits[year][key];
  const label = button.textContent.trim();
  closeExhibit(false);
  category = button;
  category.setAttribute('aria-expanded', 'true');
  exhibit.dataset.intCategory = key;
  exhibit.querySelector('h4').textContent = `${label} · ${title}`;
  exhibit.querySelector('#int-exhibit-copy').textContent = description;
  exhibit.hidden = false;
  breadcrumb.textContent = `Intervals · ${year} · ${label}`;
  exhibit.querySelector('h4').focus();
}

function exit() {
  closeExhibit(false);
  show(gate, 'Entrance');
  document.querySelector('#behind h2').focus();
}

document.querySelector('#behind h2').tabIndex = -1;
for (const choice of categories) {
  choice.setAttribute('aria-expanded', 'false');
  choice.setAttribute('aria-controls', exhibit.id);
}
experience.hidden = false;
experience.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.intYear) showRoom(button.dataset.intYear);
  if (button.dataset.intExhibit) openExhibit(button);
  switch (button.dataset.intAction) {
    case 'enter': showHall(true); break;
    case 'hall': showHall(); break;
    case 'previous': showRoom(years[years.indexOf(year) - 1]); break;
    case 'next': showRoom(years[years.indexOf(year) + 1]); break;
    case 'close-exhibit': closeExhibit(); break;
    case 'restart': year = years[0]; closeExhibit(false); show(gate, 'Entrance'); break;
    case 'exit': exit(); break;
  }
});
experience.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (category) closeExhibit();
  else if (activeView === room) showHall();
  else if (activeView === hall) show(gate, 'Entrance');
  else return;
  event.preventDefault();
});
for (const link of document.querySelectorAll('[data-int-room-link]')) {
  link.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showRoom(link.dataset.intRoomLink);
  });
}

const viewer = document.querySelector('.int-viewer');
if (typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('img');
  const title = viewer.querySelector('#int-viewer-title');
  let opener;
  for (const link of document.querySelectorAll('[data-int-enlarge]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      image.src = link.href;
      image.alt = link.querySelector('img').alt;
      title.textContent = link.dataset.caption;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    opener.focus({ preventScroll: true });
    image.removeAttribute('src');
  });
}

const events = [
  { id: 'courtyard', title: 'Courtyard sessions', date: 'Today · 6 p.m.', place: 'Campus courtyard', category: 'Music', art: 'music', description: 'An early-evening set from student musicians. Drop in for a song or stay for the whole set.' },
  { id: 'studio', title: 'Open print studio', date: 'Today · 4 p.m.', place: 'Arts studio', category: 'Workshop', art: 'print', description: 'Try a simple printmaking technique in an open studio session with materials provided.' },
  { id: 'film', title: 'Film on the lawn', date: 'Tomorrow · 8 p.m.', place: 'West lawn', category: 'Film', art: 'film', description: 'Bring a blanket for an outdoor screening. The group can decide where to meet beforehand.' },
  { id: 'market', title: 'Sunday makers market', date: 'Later · 11 a.m.', place: 'Community hall', category: 'Market', art: 'market', description: 'Browse small stalls and see what local makers have been working on.' },
];
const key = 'bottoms-up-demo-v1';
const fresh = () => ({ saved: [], rsvp: [], notes: {}, shared: [], summary: [], groupSummaries: {}, groupShares: {}, groups: [], messages: [] });
const app = document.querySelector('#bu-app');
const status = document.querySelector('#bu-status');
let stored = fresh();
try { stored = { ...stored, ...JSON.parse(sessionStorage.getItem(key)) }; } catch { /* The demo also works with storage disabled. */ }
let page = 'discover';
let mode = '';
let eventId;
let returnPage = 'discover';
let filter = 'all';
let feedTime = 'all';
let feedCategory = 'all';
let search = '';
const defaultGroup = { id: 'crew', name: 'Campus Crew' };
const groups = () => [defaultGroup, ...stored.groups];
let group = defaultGroup;
const groupName = () => group.name;
let votes = [];
const noteDrafts = new Map();
let drag;
let voteTimer;
let voting = false;
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');

function persist() {
  try { sessionStorage.setItem(key, JSON.stringify(stored)); } catch { /* Keep in-memory state when session storage is unavailable. */ }
}

function announce(message) {
  status.textContent = message;
}

function toggle(list, item) {
  const exists = stored[list].includes(item);
  stored[list] = exists ? stored[list].filter(id => id !== item) : [...stored[list], item];
  persist();
  return !exists;
}

function eventArt(event) {
  return `<div class="bu-art bu-art-${event.art}" aria-hidden="true"></div>`;
}

function eventList(items) {
  return items.length ? `<ul class="bu-event-list">${items.map(event => `
    <li><button class="bu-event-row" data-action="detail" data-event="${event.id}">${eventArt(event)}
      <span><strong>${event.title}</strong><small>${event.date} · ${event.place}</small></span></button></li>`).join('')}</ul>` : '<p class="bu-empty">No events in this view yet.</p>';
}

function detail() {
  const event = events.find(entry => entry.id === eventId);
  const saved = stored.saved.includes(event.id);
  const rsvp = stored.rsvp.includes(event.id);
  return `<button class="bu-back" data-action="back">← Back to events</button>
    <div class="bu-event-detail">${eventArt(event)}<h3 data-screen-title tabindex="-1">${event.title}</h3>
    <p class="bu-event-meta">${event.date} · ${event.place}</p><p>${event.description}</p>
    <div class="bu-app-actions">
      <button class="bu-app-primary" data-action="rsvp">${rsvp ? 'Undo RSVP' : 'RSVP'}</button>
      <button data-action="save" aria-pressed="${saved}">${saved ? 'Unsave' : 'Save'}</button>
      <button data-action="share">Share to ${groupName()} chat</button>
    </div>
    <label for="bu-note">Note for this demo</label>
    <textarea id="bu-note" rows="2" maxlength="300" placeholder="What should we remember?"></textarea>
    <div class="bu-app-actions"><button data-action="note">Save note</button><button data-action="note-delete">Delete note</button></div></div>`;
}

function savedScreen() {
  const items = events.filter(event => filter === 'rsvp' ? stored.rsvp.includes(event.id)
    : stored.saved.includes(event.id) && (filter !== 'today' || event.date.startsWith('Today')));
  return `<h3 data-screen-title tabindex="-1">Saved events</h3>
    <div class="bu-app-actions bu-filters" aria-label="Saved-event filters">
      ${[['all', 'Saved'], ['today', 'Today'], ['rsvp', 'RSVP’d']].map(([id, label]) =>
        `<button data-action="filter" data-value="${id}" aria-pressed="${filter === id}">${label}</button>`).join('')}
    </div><p class="bu-event-meta">${stored.saved.length} saved · ${stored.rsvp.length} RSVP’d</p>${eventList(items)}`;
}

function feedResults() {
  const results = events.filter(event =>
    (feedTime === 'all' || event.date.toLowerCase().startsWith(feedTime)) &&
    (feedCategory === 'all' || event.category === feedCategory) &&
    event.title.toLowerCase().includes(search.trim().toLowerCase())
  );
  return eventList(results);
}

function feedScreen() {
  return `<h3 data-screen-title tabindex="-1">For You</h3>
    <label for="bu-search">Search events</label><input id="bu-search" type="search" placeholder="Search by event name">
    <div class="bu-feed-filters">
      <label for="bu-feed-time">When<select id="bu-feed-time">${['all', 'today', 'tomorrow', 'later'].map(time =>
        `<option value="${time}" ${feedTime === time ? 'selected' : ''}>${time[0].toUpperCase() + time.slice(1)}</option>`).join('')}</select></label>
      <label for="bu-feed-category">Category<select id="bu-feed-category"><option value="all">All categories</option>
        ${events.map(event => `<option ${feedCategory === event.category ? 'selected' : ''}>${event.category}</option>`).join('')}</select></label>
    </div><div data-feed-results>${feedResults()}</div>`;
}

function settingsScreen() {
  if (page === 'about') {
    return '<button class="bu-back" data-action="settings">← Settings</button><h3 data-screen-title tabindex="-1">About the app</h3><p>BottomsUp! was a collaborative HCI course prototype for finding events, saving plans and deciding what to do together.</p><p>This browser reconstruction uses fictional events and a local sample profile.</p>';
  }
  return '<button class="bu-back" data-action="nav" data-value="discover">← Home</button><h3 data-screen-title tabindex="-1">Settings</h3><div class="bu-group-entry"><strong>Demo profile</strong><small>Local browser session</small></div><button data-action="about">About the App →</button>';
}

function groupScreen() {
  if (!mode) return `<h3 data-screen-title tabindex="-1">Groups</h3><button class="bu-app-primary" data-action="create">Create local group</button>
    ${groups().map(entry => `<button class="bu-group-entry" data-action="enter" data-value="${entry.id}"><strong>${entry.name}</strong><small>${entry.id === 'crew' ? 'Open sample group' : 'Local group'}</small></button>`).join('')}`;
  if (mode === 'ready') return `<button class="bu-back" data-action="leave">← Back to groups</button><h3 data-screen-title tabindex="-1">${groupName()}</h3><p>Vote on four fictional events and review the yes votes before sharing a summary.</p><button class="bu-app-primary" data-action="start">Start planning</button>`;
  if (mode === 'vote') {
    const event = events[votes.length];
    return `<h3 data-screen-title tabindex="-1">${groupName()} · Plan</h3>
      <p class="bu-event-meta">Event ${votes.length + 1} of ${events.length}</p>
      <p id="bu-swipe-help">Drag left to skip or right to vote yes. You can also use the arrow keys on the card or the buttons below.</p>
      <div class="bu-swipe-zone"><article class="bu-swipe-card" tabindex="0" aria-label="${event.title}" aria-describedby="bu-swipe-help" aria-keyshortcuts="ArrowLeft ArrowRight">
        ${eventArt(event)}<h4>${event.title}</h4><p class="bu-event-meta">${event.date} · ${event.place}</p>
        <p>${event.description}</p><span class="bu-vote-stamp" aria-hidden="true"></span>
      </article></div>
      <div class="bu-app-actions bu-vote-actions"><button data-action="no">× Skip</button><button class="bu-app-primary" data-action="yes">✓ Vote yes</button></div>`;
  }
  if (mode === 'review') {
    const yes = votes.filter(vote => vote.yes).map(vote => vote.id);
    return `<h3 data-screen-title tabindex="-1">Selected events</h3><p>${yes.length ? 'These are your positive votes.' : 'Your vote didn’t select any events.'}</p>
      ${yes.length ? eventList(events.filter(event => yes.includes(event.id))) : ''}
      <div class="bu-app-actions"><button class="bu-app-primary" data-action="summary">Show chat summary</button><button data-action="start">Plan again</button></div>`;
  }
  const summary = stored.groupSummaries[group.id] ?? (group.id === 'crew' ? stored.summary : []);
  const shares = stored.groupShares[group.id] ?? (group.id === 'crew' ? stored.shared : []);
  return `<h3 data-screen-title tabindex="-1">${groupName()} · Sample chat</h3><p>This chat is a local preview.</p>
    <div class="bu-chat-message"><strong>Planning summary</strong>${summary.length
      ? `<ul>${events.filter(event => summary.includes(event.id)).map(event => `<li>${event.title} · ${event.date}</li>`).join('')}</ul>`
      : '<p>No selected events have been shared.</p>'}</div>
    ${shares.length ? `<div class="bu-chat-message"><strong>Shared events</strong><ul>${events.filter(event => shares.includes(event.id)).map(event => `<li>${event.title}</li>`).join('')}</ul></div>` : ''}
    <div data-chat-messages></div>
    <form data-chat-compose><label for="bu-message">Message this sample group</label><div class="bu-app-actions"><input id="bu-message" maxlength="160" required><button type="submit">Send</button></div></form>
    <button data-action="enter" data-value="${group.id}">Back to planning group</button>`;
}

function render(focusTarget) {
  const nav = [['discover', 'For You'], ['saved', 'Saved'], ['groups', 'Groups'], ['chat', 'Chat'], ['settings', 'Settings']];
  const content = page === 'detail' ? detail()
    : page === 'saved' ? savedScreen()
    : page === 'groups' || page === 'chat' ? groupScreen()
    : page === 'settings' || page === 'about' ? settingsScreen() : feedScreen();
  app.innerHTML = `<nav class="bu-app-tabs" aria-label="Demo screens">${nav.map(([id,label]) =>
    `<button data-action="nav" data-value="${id}" aria-pressed="${page === id}">${label}</button>`).join('')}</nav><div class="bu-app-content">${content}</div>`;
  if (page === 'discover') app.querySelector('#bu-search').value = search;
  if (page === 'chat') {
    const messages = app.querySelector('[data-chat-messages]');
    for (const message of stored.messages.filter(entry => entry.groupId === group.id)) {
      const bubble = document.createElement('p');
      bubble.className = 'bu-chat-message';
      bubble.textContent = message.text;
      messages.append(bubble);
    }
  }
  if (page === 'detail') app.querySelector('#bu-note').value = noteDrafts.get(eventId) ?? stored.notes[eventId] ?? '';
  if (focusTarget) app.querySelector(focusTarget)?.focus({ preventScroll: true });
}

function cancelVote() {
  clearTimeout(voteTimer);
  voting = false;
  drag = undefined;
}

function finishVote(yes, keyboard = false) {
  if (voting || page !== 'groups' || mode !== 'vote') return;
  const event = events[votes.length];
  const card = app.querySelector('.bu-swipe-card');
  voting = true;
  drag = undefined;
  card.classList.remove('is-dragging');
  card.classList.add('is-dismissing');
  card.dataset.vote = yes ? 'yes' : 'no';
  card.querySelector('.bu-vote-stamp').textContent = yes ? '✓ Yes' : '× Skip';
  card.style.setProperty('--drag-x', `${yes ? 115 : -115}%`);
  card.style.setProperty('--drag-angle', `${yes ? 12 : -12}deg`);
  function commitVote() {
    votes.push({ id: event.id, yes });
    voting = false;
    if (votes.length === events.length) mode = 'review';
    render(mode === 'review' ? '[data-screen-title]' : keyboard ? '.bu-swipe-card' : `[data-action="${yes ? 'yes' : 'no'}"]`);
    announce(`${yes ? 'Voted yes for' : 'Skipped'} ${event.title}.`);
  }
  if (prefersReduced.matches || document.body.hasAttribute('data-motion-paused')) commitVote();
  else voteTimer = setTimeout(commitVote, 230);
}

app.addEventListener('click', event => {
  const trigger = event.target.closest('button[data-action]');
  if (!trigger) return;
  const action = trigger.dataset.action;
  const value = trigger.dataset.value;
  const current = events.find(entry => entry.id === eventId);
  const title = '[data-screen-title]';
  switch (action) {
    case 'nav':
      cancelVote();
      page = value;
      if (page === 'chat') mode = 'chat';
      if (page === 'groups' && mode === 'chat') mode = '';
      announce('');
      render(title);
      break;
    case 'settings':
    case 'about':
      page = action;
      announce('');
      render(title);
      break;
    case 'detail':
      returnPage = page;
      page = 'detail';
      eventId = trigger.dataset.event;
      announce('');
      render(title);
      break;
    case 'back': {
      const previous = eventId;
      page = returnPage;
      render(`[data-event="${previous}"]`);
      announce('');
      break;
    }
    case 'save':
      announce(toggle('saved', eventId) ? `Saved ${current.title}.` : `Removed ${current.title} from saved events.`);
      render('[data-action="save"]');
      break;
    case 'rsvp':
      announce(toggle('rsvp', eventId) ? `RSVP recorded for ${current.title} in the demo.` : 'Demo RSVP undone.');
      render('[data-action="rsvp"]');
      break;
    case 'note':
      stored.notes[eventId] = app.querySelector('#bu-note').value;
      persist();
      announce('Note saved for this demo session.');
      break;
    case 'note-delete':
      delete stored.notes[eventId];
      noteDrafts.delete(eventId);
      app.querySelector('#bu-note').value = '';
      persist();
      announce('Note removed.');
      break;
    case 'share': {
      const shares = stored.groupShares[group.id] ?? (group.id === 'crew' ? stored.shared : []);
      if (!shares.includes(eventId)) stored.groupShares[group.id] = [...shares, eventId];
      persist();
      announce(`Added ${current.title} to the sample chat.`);
      break;
    }
    case 'filter':
      filter = value;
      announce('');
      render(`[data-value="${value}"]`);
      break;
    case 'create': {
      const count = groups().length + 1;
      group = { id: `group-${count}`, name: `Group ${count}` };
      stored.groups.push(group);
      persist();
      mode = 'ready';
      render(title);
      announce('Local group created.');
      break;
    }
    case 'enter':
      group = groups().find(entry => entry.id === value) ?? defaultGroup;
      page = 'groups';
      mode = 'ready';
      announce('');
      render(title);
      break;
    case 'leave':
      mode = '';
      render('[data-action="enter"]');
      break;
    case 'start':
      votes = [];
      mode = 'vote';
      announce('');
      render('.bu-swipe-card');
      break;
    case 'yes':
    case 'no':
      finishVote(action === 'yes');
      break;
    case 'summary':
      stored.groupSummaries[group.id] = votes.filter(vote => vote.yes).map(vote => vote.id);
      persist();
      page = mode = 'chat';
      render(title);
      announce('Planning summary added to the sample chat.');
      break;
  }
});

app.addEventListener('pointerdown', event => {
  const card = event.target.closest('.bu-swipe-card');
  if (!card || voting || !event.isPrimary || event.button !== 0 || drag) return;
  drag = { card, pointerId: event.pointerId, start: event.clientX, dx: 0 };
  card.setPointerCapture(event.pointerId);
  card.classList.add('is-dragging');
});
app.addEventListener('pointermove', event => {
  if (drag?.pointerId !== event.pointerId) return;
  drag.dx = event.clientX - drag.start;
  drag.card.style.setProperty('--drag-x', `${drag.dx}px`);
  drag.card.style.setProperty('--drag-angle', `${Math.max(-12, Math.min(12, drag.dx / 10))}deg`);
  drag.card.dataset.vote = Math.abs(drag.dx) < 14 ? '' : drag.dx > 0 ? 'yes' : 'no';
  drag.card.querySelector('.bu-vote-stamp').textContent = drag.dx > 0 ? '✓ Yes' : '× Skip';
});
function release(event) {
  if (drag?.pointerId !== event.pointerId) return;
  const { card, dx } = drag;
  const threshold = Math.min(78, card.offsetWidth * .22);
  drag = undefined;
  if (event.type === 'pointerup' && Math.abs(dx) >= threshold) {
    finishVote(dx > 0);
    return;
  }
  card.classList.remove('is-dragging');
  card.removeAttribute('data-vote');
  card.style.removeProperty('--drag-x');
  card.style.removeProperty('--drag-angle');
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) app.addEventListener(event, release);
app.addEventListener('keydown', event => {
  if (!event.target.closest('.bu-swipe-card') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  finishVote(event.key === 'ArrowRight', true);
});

app.addEventListener('input', event => {
  if (event.target.id === 'bu-note') noteDrafts.set(eventId, event.target.value);
  if (event.target.id === 'bu-search') {
    search = event.target.value;
    app.querySelector('[data-feed-results]').innerHTML = feedResults();
  }
});

app.addEventListener('change', event => {
  if (event.target.id === 'bu-feed-time') feedTime = event.target.value;
  else if (event.target.id === 'bu-feed-category') feedCategory = event.target.value;
  else return;
  app.querySelector('[data-feed-results]').innerHTML = feedResults();
});

app.addEventListener('submit', event => {
  if (!event.target.matches('[data-chat-compose]')) return;
  event.preventDefault();
  const text = app.querySelector('#bu-message').value.trim();
  if (!text) return;
  stored.messages.push({ groupId: group.id, text });
  persist();
  render('#bu-message');
  announce('Message added to this local chat.');
});

const reset = document.querySelector('[data-bu-reset]');
reset.hidden = false;
reset.addEventListener('click', () => {
  cancelVote();
  stored = fresh();
  noteDrafts.clear();

  page = 'discover';
  mode = '';
  eventId = undefined;
  filter = feedTime = feedCategory = 'all';
  search = '';
  group = defaultGroup;
  votes = [];
  persist();
  render();
  announce('The demo has been reset.');
});
render();

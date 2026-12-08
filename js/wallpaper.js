import { wallpaperLayout } from './wallpaper-memories.js';

const wallpaper = document.querySelector('#memory-wallpaper');
const mobileCaption = document.querySelector('#mobile-memory-caption');
const menu = document.querySelector('.desktop-links');
const folderNavigation = document.querySelector('#desktop-worlds');
let active;

function clearMemory() {
  active?.setAttribute('aria-pressed', 'false');
  active = undefined;
  mobileCaption.hidden = true;
}

function createTile(memory, desktopArea, mobileArea) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'memory-tile';
  tile.dataset.memory = memory.id;
  tile.style.setProperty('--memory-area', desktopArea);
  tile.style.setProperty('--memory-mobile-area', mobileArea);
  tile.setAttribute('aria-label', memory.title);
  tile.setAttribute('aria-pressed', 'false');

  const visual = document.createElement('img');
  visual.className = 'memory-image';
  visual.src = memory.src;
  visual.alt = memory.alt;
  visual.decoding = 'async';
  visual.draggable = false;
  visual.style.objectPosition = memory.objectPosition;

  const caption = document.createElement('span');
  caption.className = 'memory-caption';
  caption.id = `memory-caption-${memory.id}`;
  caption.textContent = memory.caption;
  tile.setAttribute('aria-describedby', caption.id);
  tile.append(visual, caption);
  if (memory.id === '09-desk') {
    tile.insertAdjacentHTML('beforeend', '<svg class="world-eyes memory-eyes" viewBox="187 113 432 205" aria-hidden="true" focusable="false"><use href="assets/doodles/suspicious-eyes.svg#outlines"/><use class="world-pupils" href="assets/doodles/suspicious-eyes.svg#pupils"/></svg>');
  }
  return tile;
}

async function loadMemories() {
  const response = await fetch('assets/wallpaper/wallpaper-manifest.json');
  if (!response.ok) throw new Error(`Wallpaper manifest returned HTTP ${response.status}`);
  const memories = new Map((await response.json()).map(memory => [memory.id, memory]));
  wallpaper.append(...wallpaperLayout.map(([id, desktop, mobile]) => createTile(memories.get(id), desktop, mobile)));
}

loadMemories().catch(error => console.warn('The wallpaper could not be loaded.', error));

wallpaper.addEventListener('click', event => {
  const tile = event.target.closest('.memory-tile');
  if (!tile) return;
  const previous = active;
  clearMemory();
  if (tile !== previous) {
    active = tile;
    active.setAttribute('aria-pressed', 'true');
    mobileCaption.textContent = tile.querySelector('.memory-caption').textContent;
    mobileCaption.hidden = false;
  }
});

folderNavigation.addEventListener('pointerenter', event => {
  if (event.pointerType !== 'touch') folderNavigation.setAttribute('data-pointer-inside', '');
});
for (const eventName of ['pointerleave', 'pointercancel']) {
  folderNavigation.addEventListener(eventName, () => folderNavigation.removeAttribute('data-pointer-inside'));
}
window.addEventListener('pagehide', () => folderNavigation.removeAttribute('data-pointer-inside'));

document.addEventListener('click', event => {
  if (!event.target.closest('.memory-tile, #desktop-worlds')) clearMemory();
  if (!menu.contains(event.target)) menu.open = false;
});

wallpaper.addEventListener('keydown', event => {
  if (event.key === 'Escape') clearMemory();
});

menu.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});

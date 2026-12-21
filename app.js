'use strict';

const BOT_LINK = '';
const CHANNEL_LINK = '';

const statusBox = document.querySelector('#status');
let statusTimer;
function notify(message) {
  clearTimeout(statusTimer);
  statusBox.textContent = message;
  statusTimer = setTimeout(() => { statusBox.textContent = ''; }, 3200);
}

function connectTelegram(selector, value, message) {
  const url = /^https:\/\/t\.me\//.test(value) ? new URL(value) : null;
  const valid = url && url.origin === 'https://t.me' && !url.username && !url.password && url.pathname.length > 1;
  for (const link of document.querySelectorAll(selector)) {
    if (valid) {
      link.href = url.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.addEventListener('click', event => {
        event.preventDefault();
        notify(message);
      });
    }
  }
}

connectTelegram('[data-bot]', BOT_LINK, 'Бот для записи пока не подключён.');
connectTelegram('[data-channel]', CHANNEL_LINK, 'Ссылка на канал пока недоступна.');

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu');
const mobileMenu = matchMedia('(max-width: 56rem)');

function toggleMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
  menu.classList.toggle('open', open);
  if (open) menu.querySelector('a').focus({ preventScroll: true });
}

menuButton.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !menu.classList.contains('open') || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  toggleMenu(false);
  const target = document.getElementById(link.hash.slice(1));
  if (target) {
    target.tabIndex = -1;
    requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
});
document.addEventListener('click', event => {
  if (menu.classList.contains('open') && !menuButton.contains(event.target) && !menu.contains(event.target)) {
    const focusWasInside = menu.contains(document.activeElement);
    toggleMenu(false);
    if (focusWasInside) menuButton.focus({ preventScroll: true });
  }
});
document.addEventListener('focusin', event => {
  if (menu.classList.contains('open') && !menu.contains(event.target) && !menuButton.contains(event.target)) toggleMenu(false);
});
mobileMenu.addEventListener('change', event => {
  if (!event.matches) toggleMenu(false);
});

function onSwipe(element, callback) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  element.addEventListener('touchend', event => {
    if (!start) return;
    const touch = event.changedTouches[0];
    const x = start.clientX - touch.clientX;
    const y = start.clientY - touch.clientY;
    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) callback(Math.sign(x));
    start = null;
  });
}

const strip = document.querySelector('.gallery');
const photos = [...strip.querySelectorAll('a')];
const galleryScroll = document.querySelector('.gallery-scroll');
const gallerySlider = galleryScroll.querySelector('input');
const galleryMax = () => Math.max(0, strip.scrollWidth - strip.clientWidth);
function syncGallerySlider() {
  const max = galleryMax();
  galleryScroll.hidden = max < 2;
  const progress = max ? Math.max(0, Math.min(1, strip.scrollLeft / max)) : 0;
  gallerySlider.value = Math.round(progress * Number(gallerySlider.max));
  gallerySlider.setAttribute('aria-valuetext', Math.round(progress * 100) + '% галереи');
}
gallerySlider.addEventListener('input', () => {
  strip.scrollTo({ left: galleryMax() * Number(gallerySlider.value) / Number(gallerySlider.max), behavior: 'instant' });
});
strip.addEventListener('scroll', syncGallerySlider, { passive: true });
new ResizeObserver(syncGallerySlider).observe(strip);
syncGallerySlider();

const viewer = document.querySelector('#works dialog');
const preview = viewer.querySelector('img');
let selectedPhoto = 0;

function progress(index) {
  return String(index + 1).padStart(2, '0') + ' / ' + photos.length;
}


function showPhoto(index) {
  selectedPhoto = (index + photos.length) % photos.length;
  const link = photos[selectedPhoto];
  preview.src = link.href;
  preview.alt = link.querySelector('img').alt;
  viewer.querySelector('span').textContent = progress(selectedPhoto);
}
photos.forEach((link, index) => {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !viewer.showModal) return;
    event.preventDefault();
    showPhoto(index);
    viewer.showModal();
  });
});
viewer.querySelector('.prev').addEventListener('click', () => showPhoto(selectedPhoto - 1));
viewer.querySelector('.next').addEventListener('click', () => showPhoto(selectedPhoto + 1));
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(selectedPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(selectedPhoto + 1);
});
onSwipe(preview, step => showPhoto(selectedPhoto + step));

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    toggleMenu(false);
    menuButton.focus();
  }
});

const courses = document.querySelector('#courses');
const overview = courses.querySelector('.overview');
const back = courses.querySelector('.back');
const courseLinks = [...courses.querySelectorAll('.course-detail')];
let selected = null;
document.documentElement.classList.add('course-ui');

function syncProgram({ focus = false } = {}) {
  const previous = selected;
  selected = courseLinks.find(link => link.getAttribute('href') === location.hash) ?? null;
  overview.hidden = !!selected;
  back.hidden = !selected;
  for (const link of courseLinks) {
    document.getElementById(link.hash.slice(1)).hidden = link !== selected;
  }
  if (focus && (selected || previous)) {
    (selected ? back : previous).focus({ preventScroll: true });
    if (selected || location.hash === '#courses') {
      courses.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
}

for (const link of courseLinks) {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    event.preventDefault();
    // Give the browser Back button a predictable overview destination.
    if (location.hash !== '#courses') history.replaceState(history.state, '', '#courses');
    history.pushState({ courseFromOverview: true }, '', link.hash);
    syncProgram({ focus: true });
  });
}
back.addEventListener('click', event => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (history.state?.courseFromOverview) {
    history.back();
  } else {
    history.replaceState(null, '', '#courses');
    syncProgram({ focus: true });
  }
});
addEventListener('popstate', () => syncProgram({ focus: true }));
addEventListener('hashchange', () => syncProgram({ focus: true }));
syncProgram();
if (selected) courses.scrollIntoView({ block: 'start', behavior: 'instant' });

const reviewTabs = document.querySelector('.review-tabs');
const reviewButtons = [...reviewTabs.querySelectorAll('button')];
function selectReviewTab(index, moveFocus = false) {
  reviewButtons.forEach((button, i) => {
    const active = i === index;
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
    document.getElementById(button.dataset.reviewTab).hidden = !active;
  });
  if (moveFocus) reviewButtons[index].focus();
}

reviewTabs.setAttribute('role', 'tablist');
reviewTabs.setAttribute('aria-label', 'Виды отзывов');
reviewButtons.forEach((button, index) => {
  const panel = document.getElementById(button.dataset.reviewTab);
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', button.id);
  panel.tabIndex = 0;
  button.addEventListener('click', () => selectReviewTab(index));
  button.addEventListener('keydown', event => {
    const target = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    selectReviewTab(target, true);
  });
});
selectReviewTab(0);
reviewTabs.hidden = false;

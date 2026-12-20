'use strict';

const TELEGRAM_BOT_URL = '';
const directions = document.querySelector('#directions');
const telegramLink = document.querySelector('#lesson-telegram');
const telegramNote = document.querySelector('#telegram-note');
const telegramUnavailable = document.querySelector('#telegram-unavailable');

function getTelegramLink(payload) {
  if (!TELEGRAM_BOT_URL.trim()) return null;

  let url;
  try {
    url = new URL(TELEGRAM_BOT_URL);
  } catch {
    return null;
  }

  if (url.origin !== 'https://t.me' || url.username || url.password || !/^\/[a-z\d_]+\/?$/i.test(url.pathname)) {
    return null;
  }

  url.searchParams.set('start', payload);
  return url.href;
}

function updateTelegramLink() {
  const direction = directions.querySelector('input:checked')?.value;
  const payload = direction === 'lashes' || direction === 'brows' ? direction : 'general';
  const href = getTelegramLink(payload);

  if (href) {
    telegramLink.href = href;
    telegramLink.target = '_blank';
    telegramLink.rel = 'noopener noreferrer';
    telegramLink.removeAttribute('aria-disabled');
  } else {
    telegramLink.removeAttribute('href');
    telegramLink.setAttribute('aria-disabled', 'true');
  }

  telegramNote.hidden = !href;
  telegramUnavailable.hidden = Boolean(href);
}

updateTelegramLink();
directions.addEventListener('change', updateTelegramLink);
window.addEventListener('pageshow', updateTelegramLink);

document.querySelectorAll('[data-direction]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const direction = directions.querySelector(`input[value="${link.dataset.direction}"]`);
    direction.checked = true;
    updateTelegramLink();
  });
});

document.querySelectorAll('.faq details').forEach((item) => {
  const summary = item.querySelector('summary');
  const syncExpanded = () => summary.setAttribute('aria-expanded', String(item.open));
  syncExpanded();
  item.addEventListener('toggle', syncExpanded);
});


const mobileLesson = document.querySelector('.mobile-lesson');

if (mobileLesson && 'IntersectionObserver' in window) {
  const visibleSections = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleSections.add(target);
      else visibleSections.delete(target);
    }

    mobileLesson.hidden = visibleSections.size > 0;
  });

  observer.observe(document.querySelector('.hero'));
  observer.observe(document.querySelector('#request'));
  document.documentElement.classList.add('has-mobile-lesson');
}

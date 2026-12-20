'use strict';

const TELEGRAM_BOT_URL = '';
const TELEGRAM_GROUP_URL = 'https://t.me/poletaeva_lashh';
const directions = document.querySelector('#directions');
const telegramLink = document.querySelector('#lesson-telegram');
const telegramNote = document.querySelector('#telegram-note');
const telegramUnavailable = document.querySelector('#telegram-unavailable');

function getTelegramUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' || url.origin !== 'https://t.me' || url.username || url.password) return null;
  return url;
}

function getTelegramLink(payload) {
  const url = getTelegramUrl(TELEGRAM_BOT_URL);
  if (!url || !/^\/[a-z\d_]+\/?$/i.test(url.pathname)) return null;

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

const telegramGroupUrl = getTelegramUrl(TELEGRAM_GROUP_URL);
if (telegramGroupUrl && /^\/(?:[a-z\d_]+|(?:\+|joinchat\/)[a-z\d_-]+)\/?$/i.test(telegramGroupUrl.pathname)) {
  document.querySelectorAll('[data-telegram-group]').forEach((link) => {
    link.href = telegramGroupUrl.href;
    link.hidden = false;
  });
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

const faqItems = document.querySelectorAll('.faq details');
if (window.matchMedia('(min-width: 48rem)').matches) {
  faqItems[0].open = true;
}

faqItems.forEach((item) => {
  const summary = item.querySelector('summary');
  const syncExpanded = () => summary.setAttribute('aria-expanded', String(item.open));
  syncExpanded();
  item.addEventListener('toggle', syncExpanded);
});

'use strict';

// Configure only a verified bot URL; an empty value never advertises a lesson.
const TELEGRAM_BOT_URL = '';

// Add a same-origin server path only after it can validate and accept applications
// (POST JSON: direction, message; success: { accepted: true }). Keep all secrets server-side.
const APPLICATION_ENDPOINT = '';

function getApplicationEndpoint() {
  if (!APPLICATION_ENDPOINT.startsWith('/') || APPLICATION_ENDPOINT.startsWith('//')) return null;
  try {
    const url = new URL(APPLICATION_ENDPOINT, location.origin);
    return url.origin === location.origin && /^https?:$/.test(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function getTelegramUrl(value) {
  try {
    const url = new URL(value);
    return url.origin === 'https://t.me' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function getTelegramLink(payload) {
  const url = getTelegramUrl(TELEGRAM_BOT_URL);
  if (!url || !/^\/[a-z\d_]+\/?$/i.test(url.pathname)) return null;
  url.searchParams.set('start', payload);
  return url.href;
}

(() => {
  const lesson = document.getElementById('lesson-telegram');
  const note = document.getElementById('telegram-note');
  const lessonOption = document.getElementById('lesson-option');

  function updateLesson(direction) {
    const href = getTelegramLink(direction === 'brows' || direction === 'lashes' ? direction : 'general');
    if (lesson) {
      lesson.hidden = !href;
      if (href) {
        lesson.href = href;
        lesson.target = '_blank';
        lesson.rel = 'noopener noreferrer';
        lesson.removeAttribute('aria-disabled');
      } else {
        lesson.removeAttribute('href');
      }
    }
    if (note) note.hidden = !href;
    if (lessonOption) lessonOption.hidden = !href;
  }
  updateLesson('general');
  const directions = document.getElementById('directions');
  const message = document.getElementById('message');
  const form = document.getElementById('application-form');
  const submit = document.getElementById('send-application');
  const status = document.getElementById('application-status');
  if (!directions || !message || !form || !submit || !status) return;
  const endpoint = getApplicationEndpoint();

  const radios = [...directions.querySelectorAll('input[type="radio"][name="direction"]')];
  const templates = new Map([
    ['brows', 'Здравствуйте! Интересует курс по бровям. Подскажите, пожалуйста, программу, стоимость и ближайшие даты?'],
    ['lashes', 'Здравствуйте! Интересует обучение наращиванию ресниц. Помогите выбрать между START, PRO и EXPERT. Какие есть даты и сколько стоит обучение?'],
    ['general', message.defaultValue]
  ]);
  const formats = new Set(['START', 'PRO', 'EXPERT']);
  const drafts = new Map(); // Only in this tab, never sent or persisted.
  let selection = '';
  let sending = false;

  function select(direction, requestedFormat) {
    const radio = radios.find(input => input.value === direction);
    if (!radio || !templates.has(direction)) return null;
    const format = direction === 'lashes' && formats.has(requestedFormat) ? requestedFormat : '';
    const key = format || direction;
    if (selection !== key) {
      if (selection && !message.readOnly) drafts.set(selection, message.value);
      const template = format
        ? `Здравствуйте! Хочу узнать о формате ${format} курса по наращиванию ресниц. Подскажите, пожалуйста, стоимость и ближайшие даты?`
        : templates.get(direction);
      message.value = drafts.get(key) ?? template;
      selection = key;
    }
    radio.checked = true;
    updateLesson(direction);
    if (endpoint && !sending) status.textContent = '';
    return radio;
  }

  const initial = radios.find(input => input.checked) || radios.find(input => input.value === 'general');
  if (initial) select(initial.value);
  directions.hidden = false;
  if (endpoint) {
    submit.disabled = false;
    status.textContent = '';
  }
  directions.addEventListener('change', event => {
    if (radios.includes(event.target) && event.target.checked) select(event.target.value);
  });
  document.querySelectorAll('[data-direction]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button > 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const radio = select(link.dataset.direction, link.dataset.format);
      // Keep native anchor history/scroll. With a keyboard, continue at the destination.
      if (radio && event.detail === 0) requestAnimationFrame(() => radio.focus({ preventScroll: true }));
    });
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const restored = radios.find(input => input.checked);
    if (!restored) return;
    if (restored.value !== (formats.has(selection) ? 'lashes' : selection)) select(restored.value);
    else updateLesson(restored.value);
  });
  message.addEventListener('input', () => {
    if (endpoint && !sending) status.textContent = '';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!endpoint || sending) return;

    const direction = radios.find(input => input.checked)?.value;
    const text = message.value.trim();
    if (!templates.has(direction) || !text) {
      status.textContent = 'Выберите направление и заполните текст заявки.';
      if (!text) message.focus();
      return;
    }

    sending = true;
    submit.disabled = true;
    status.textContent = 'Отправляем заявку…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction, message: text })
      });
      if (!response.ok || (await response.json()).accepted !== true) throw new Error('Not accepted');
      status.textContent = 'Заявка отправлена.';
    } catch {
      status.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз.';
    } finally {
      sending = false;
      submit.disabled = false;
    }
  });
})();

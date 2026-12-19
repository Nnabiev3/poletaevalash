'use strict';

const directions = document.querySelector('#directions');
const courseChoice = document.querySelector('#course-choice');
const course = document.querySelector('#course');
const message = document.querySelector('#message');
const copy = document.querySelector('#copy');
const status = document.querySelector('#copy-status');

const templates = {
  brows: 'Здравствуйте! Интересует обучение бровям. Подскажите, пожалуйста, программу курса, формат занятий и ближайшие даты?',
  lashes: 'Здравствуйте! Интересует обучение наращиванию ресниц. Подскажите, пожалуйста, ближайшие даты и условия участия в форматах START, PRO и EXPERT?',
  undecided: message.value
};

function updateMessage() {
  const direction = directions.querySelector('input:checked').value;
  courseChoice.hidden = direction !== 'lashes';
  message.value = direction === 'lashes' && course.value
    ? `Здравствуйте! Интересует курс ${course.value} по наращиванию ресниц. Подскажите, пожалуйста, ближайшие даты и условия участия?`
    : templates[direction];
  status.textContent = '';
}

updateMessage();
directions.addEventListener('change', updateMessage);
course.addEventListener('change', updateMessage);
window.addEventListener('pageshow', updateMessage);

document.querySelectorAll('[data-direction]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const direction = directions.querySelector(`input[value="${link.dataset.direction}"]`);
    direction.checked = true;
    if (link.dataset.course) course.value = link.dataset.course;
    updateMessage();
  });
});

copy.addEventListener('click', async () => {
  const text = message.value;
  status.textContent = '';

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      if (message.value === text) status.textContent = 'Текст скопирован';
      return;
    } catch {
      // В некоторых браузерах Clipboard API недоступен для file://.
    }
  }

  if (message.value !== text) return;

  message.focus();
  message.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    // Выделение текста остаётся доступным для ручного копирования.
  }

  if (copied) {
    copy.focus();
    status.textContent = 'Текст скопирован';
  } else {
    status.textContent = 'Текст выделен. Нажмите Ctrl+C (⌘C на Mac) или выберите «Копировать» в меню.';
  }
});

message.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || message.selectionStart === message.selectionEnd) return;

  const end = message.selectionEnd;
  message.setSelectionRange(end, end);
  copy.focus();
  status.textContent = '';
});

document.querySelectorAll('.faq details').forEach((item) => {
  const summary = item.querySelector('summary');
  const syncExpanded = () => summary.setAttribute('aria-expanded', String(item.open));
  syncExpanded();
  item.addEventListener('toggle', syncExpanded);
});

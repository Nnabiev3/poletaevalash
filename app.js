'use strict';

const directions = document.querySelector('#directions');
const message = document.querySelector('#message');
const copy = document.querySelector('#copy');
const status = document.querySelector('#copy-status');

const templates = {
  brows: 'Здравствуйте! Интересует обучение бровям. Подскажите, пожалуйста, программу курса, формат занятий и ближайшие даты?',
  lashes: 'Здравствуйте! Интересует обучение наращиванию ресниц. Подскажите, пожалуйста, ближайшие даты и условия участия в форматах START, PRO и EXPERT?',
  undecided: message.value
};

function updateMessage(direction) {
  message.value = templates[direction];
  status.textContent = '';
}

updateMessage(directions.querySelector('input:checked').value);

directions.addEventListener('change', (event) => {
  updateMessage(event.target.value);
});

document.querySelectorAll('[data-direction]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

    const direction = link.dataset.direction;
    directions.querySelector(`input[value=${direction}]`).checked = true;
    updateMessage(direction);
  });
});

copy.addEventListener('click', async () => {
  const text = message.value;
  status.textContent = '';

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      if (message.value === text) status.textContent = 'Сообщение скопировано.';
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
    status.textContent = 'Сообщение скопировано.';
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
